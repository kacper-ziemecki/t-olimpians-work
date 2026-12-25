// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. k najmniejszych sum generujemy kopcem po posortowanych wartosciach: ze zbioru o najwiekszym elemencie i robimy zbior
//    z dolozonym i+1 oraz zbior, w ktorym i zamieniono na i+1. Stad znamy sume S i numer r wsrod zbiorow o sumie S.
// 2. Zbiory o sumie S przegladamy leksykograficznie: dokladamy kolejne korale o wartosci nie wiekszej niz reszta.
// 3. Kazdy odwiedzony niepelny zbior ma sume <S, a takich zbiorow jest mniej niz k - przegladanie jest wiec szybkie.
// 4. Nastepny koral o wartosci <=x znajdujemy drzewem przedzialowym z minimum w O(log n).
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

const int N=1<<20;
int n,k,r,a[N],t[2*N];
vector<int> sel;

// najmniejszy indeks >=p z wartoscia <=x (n - brak)
int nxt(int p,ll rem){
    int x=min<ll>(rem,1e9);
    if(p>=n) return n;
    p+=N;
    while(t[p]>x){
        while(p&1) p>>=1;
        if(!p) return n;
        p++;
    }
    while(p<N){
        p*=2;
        if(t[p]>x) p++;
    }
    return p-N;
}
bool go(int pos,ll rem){
    for(int j=nxt(pos,rem);j<n;j=nxt(j+1,rem)){
        sel.pb(j+1);
        if(a[j]==rem){
            if(--r==0) return true;
        }
        else if(go(j+1,rem-a[j])) return true;
        sel.pop_back();
    }
    return false;
}
void solve(){
    n=rd(),k=rd();
    fill(t,t+2*N,INT_MAX);
    for(int i=0;i<n;i++) a[i]=t[i+N]=rd();
    for(int i=N-1;i;i--) t[i]=min(t[2*i],t[2*i+1]);
    if(k==1){
        cout<<"0\n\n";
        return;
    }
    vector<int> b(a,a+n);
    sort(b.begin(),b.end());
    priority_queue<pair<ll,int>,vector<pair<ll,int>>,greater<pair<ll,int>>> q;
    q.push({b[0],0});
    ll S=0;
    for(int i=2;i<=k;i++){  // zbior numer 1 jest pusty
        auto [s,x]=q.top();
        q.pop();
        if(s!=S) S=s, r=0;
        r++;
        if(x+1<n) q.push({s+b[x+1],x+1}), q.push({s-b[x]+b[x+1],x+1});
    }
    go(0,S);
    cout<<S<<'\n';
    for(size_t i=0;i<sel.size();i++) cout<<(i ? " " : "")<<sel[i];
    cout<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
