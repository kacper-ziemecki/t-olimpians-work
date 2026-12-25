// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Nowy basen to: jedna zmieniona alejka, dwie sasiednie alejki albo dwie alejki stykajace sie z tym samym basenem R.
//    Dwa pierwsze przypadki sprawdzamy wprost.
// 2. Suma obwodow basenow jest rzedu n^2, wiec dla kazdego R mozemy przejrzec wszystkie alejki na jego brzegu.
// 3. Alejki przy R sortujemy malejaco po sumie sasiednich basenow (z jednakowym zbiorem basenow zostawiamy najwyzej 2).
//    Dla kazdej sprawdzamy kolejne, dopoki gorne ograniczenie (suma bez czesci wspolnych) poprawia wynik.
// 4. Baseny sa prostokatami, wiec z danym basenem wspolnym jest tylko kilka roznych zbiorow - petla szybko sie konczy.
#include<bits/stdc++.h>
#include<ext/pb_ds/tree_policy.hpp>
#include<ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
typedef tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update> pbds;
#define endl '\n'
#define pb push_back
void dbg_out(){cout << endl; }
template<typename Head, typename... Tail> void dbg_out(Head H, Tail... T){cout << ' ' << H; dbg_out(T...);}
#define dbg(...) cout << '(' << #__VA_ARGS__ << "):", dbg_out(__VA_ARGS__)

typedef unsigned long long ull;

// szybkie wczytywanie liczb calkowitych
int rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g(),x=0;
    bool neg=false;
    while(c!=-1 && (c<'0' || c>'9')) neg=c=='-', c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return neg ? -x : x;
}

const int N=1002;
int n,id_[N*N],tot[N*N];  // id_: numer basenu (0 - alejka), tot: 1 + suma sasiednich basenow
ull h[N*N];               // hasz zbioru sasiednich basenow
char s[N*N];
vector<int> sz(1);

// rozne baseny przy alejce c
int near_(int c,int* t){
    int k=0;
    for(int d:{1,-1,N,-N}) if(id_[c+d] && find(t,t+k,id_[c+d])==t+k) t[k++]=id_[c+d];
    return k;
}
int both(int a,int b){  // wielkosc basenu po zmianie alejek a i b, ktore sie ze soba lacza
    int t[4],u[4],k=near_(a,t),l=near_(b,u),r=tot[a]+1;
    for(int i=0;i<l;i++) if(find(t,t+k,u[i])==t+k) r+=sz[u[i]];
    return r;
}
void solve(){
    cin>>n;
    for(int i=1;i<=n;i++) cin>>(s+i*N+1);
    for(int i=1;i<=n;i++) for(int j=1;j<=n;j++){
        int c=i*N+j;
        if(s[c]!='B' || id_[c]) continue;
        int a=1,b=1;  // prostokat a x b
        while(s[c+a*N]=='B') a++;
        while(s[c+b]=='B') b++;
        for(int x=0;x<a;x++) for(int y=0;y<b;y++) id_[c+x*N+y]=sz.size();
        sz.pb(a*b);
    }
    int m=sz.size(),best=*max_element(sz.begin(),sz.end()),t[4];
    vector<int> st(m+1);
    vector<ull> rnd(m);
    mt19937_64 gen(2016);
    for(auto& x:rnd) x=gen();
    auto alley=[&](int c){ return s[c]=='A'; };
    for(int c=0;c<N*N;c++) if(alley(c)){
        int k=near_(c,t);
        tot[c]=1;
        for(int i=0;i<k;i++) tot[c]+=sz[t[i]], h[c]+=rnd[t[i]], st[t[i]]++;
        best=max(best,tot[c]);
    }
    for(int c=0;c<N*N;c++) if(alley(c)) for(int d:{1,N}) if(alley(c+d)) best=max(best,both(c,c+d));
    // alejki pogrupowane wedlug basenow
    for(int i=0;i<m;i++) st[i+1]+=st[i];
    vector<int> e(st[m]);
    for(int c=0;c<N*N;c++) if(alley(c)){
        int k=near_(c,t);
        for(int i=0;i<k;i++) e[--st[t[i]]]=c;
    }
    vector<int> q;
    for(int r=1;r<m;r++){
        sort(e.begin()+st[r],e.begin()+st[r+1],[&](int a,int b){ return tot[a]!=tot[b] ? tot[a]>tot[b] : h[a]<h[b]; });
        q.clear();
        for(int i=st[r];i<st[r+1];i++) if(i<st[r]+2 || h[e[i]]!=h[e[i-2]]) q.pb(e[i]);
        for(size_t i=0;i<q.size();i++) for(size_t j=i+1;j<q.size();j++){
            if(tot[q[i]]+tot[q[j]]-sz[r]<=best) break;
            best=max(best,both(q[i],q[j]));
        }
    }
    cout<<best<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
