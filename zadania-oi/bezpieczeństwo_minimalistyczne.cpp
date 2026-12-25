// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Niech w(v) to liczba pozostalych policjantow: 0<=w(v)<=p(v) oraz w(u)+w(v)=b dla kazdej ulicy.
// 2. W spojnej skladowej jedna wartosc t wyznacza reszte: w(v) = t + c_v albo w(v) = -t + c_v.
// 3. Kazdy wierzcholek daje przedzial dozwolonych t. Krawedz zamykajaca cykl parzysty daje tylko warunek zgodnosci,
//    a nieparzysty wyznacza t jednoznacznie (musi wyjsc liczba calkowita).
// 4. Suma w na skladowej jest liniowa wzgledem t, wiec skrajne wartosci sa na koncach przedzialu.
// 5. Wynik to suma p minus najwieksza i najmniejsza mozliwa suma w.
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

typedef long long ll;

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

const int N=500005,M=3000005;
int p[N],s[N],a[M],b[M],w[M],st[N],e[2*M];
ll c[N];

void solve(){
    int n=rd(),m=rd();
    ll all_=0,mn=0,mx=0;
    for(int i=1;i<=n;i++) all_+=p[i]=rd();
    // krawedzie wierzcholka v: e[st[v]..st[v+1])
    for(int i=0;i<m;i++){
        a[i]=rd(), b[i]=rd(), w[i]=rd();
        st[a[i]]++, st[b[i]]++;
    }
    for(int i=1;i<=n+1;i++) st[i]+=st[i-1];
    for(int i=0;i<m;i++) e[--st[a[i]]]=i, e[--st[b[i]]]=i;
    vector<int> q;
    for(int r=1;r<=n;r++) if(!s[r]){
        ll lo=0,hi=p[r],S=0,C=0;  // zakres t oraz suma w = S*t+C
        q={r};
        s[r]=1;
        for(int i=0;i<(int)q.size();i++){
            int v=q[i];
            S+=s[v], C+=c[v];
            // 0 <= s*t+c <= p
            if(s[v]>0) lo=max(lo,-c[v]), hi=min(hi,p[v]-c[v]);
            else lo=max(lo,c[v]-p[v]), hi=min(hi,c[v]);
            for(int j=st[v];j<st[v+1];j++){
                int k=e[j],u=a[k]^b[k]^v;
                if(!s[u]) s[u]=-s[v], c[u]=w[k]-c[v], q.pb(u);
                else{
                    ll d=w[k]-c[u]-c[v];  // (s_u+s_v)*t = d
                    if(s[u]!=s[v]){ if(d) lo=1, hi=0; }
                    else if(d%2) lo=1, hi=0;
                    else d=d/2*s[v], lo=max(lo,d), hi=min(hi,d);
                }
                if(lo>hi){ cout<<"NIE\n"; return; }
            }
        }
        if(lo>hi){ cout<<"NIE\n"; return; }
        mn+=min(S*lo,S*hi)+C;
        mx+=max(S*lo,S*hi)+C;
    }
    cout<<all_-mx<<' '<<all_-mn<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
