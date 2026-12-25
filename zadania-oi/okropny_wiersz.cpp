// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Fragment [a,b] ma okres d wtedy i tylko wtedy, gdy [a,b-d] = [a+d,b]. Sprawdzamy to haszami.
// 2. Pelny okres musi dzielic dlugosc L. Jesli okresem jest L/p i L/q (p, q rozne pierwsze), to tez L/(pq),
//    wiec dzielniki pierwsze mozna rozpatrywac niezaleznie.
// 3. Startujemy od d=L i dla kazdego wystapienia czynnika pierwszego p w L: jesli d/p tez jest okresem, to d/=p.
// 4. Najmniejsze dzielniki pierwsze liczymy sitem, wiec zapytanie kosztuje O(log n).
// 5. Dwa moduly z losowa podstawa, bo hasz z przepelnieniem 64-bit psuje slowo Thuego-Morse'a.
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

const int N=500005;
const ll M[2]={1000000007,998244353};
int h[2][N],pw[2][N];

void build(const string& s){
    mt19937 rng(chrono::steady_clock::now().time_since_epoch().count());
    for(int k=0;k<2;k++){
        ll base=1000+rng()%900000000;
        pw[k][0]=1;
        for(int i=0;i<(int)s.size();i++){
            h[k][i+1]=(h[k][i]*base+s[i])%M[k];
            pw[k][i+1]=pw[k][i]*base%M[k];
        }
    }
}
// czy fragmenty dlugosci len od pozycji a i b sa rowne
bool same(int a,int b,int len){
    for(int k=0;k<2;k++)
        if((h[k][a+len]-h[k][b+len]-(ll)(h[k][a]-h[k][b])*pw[k][len])%M[k]) return false;
    return true;
}

int low[N];

void solve(){
    int n,q;
    string s;
    cin>>n>>s>>q;
    build(s);
    // low[x] - najmniejszy dzielnik pierwszy x
    for(int i=2;i<=n;i++) if(!low[i]) for(int j=i;j<=n;j+=i) if(!low[j]) low[j]=i;
    while(q--){
        int a,b;
        cin>>a>>b;
        a--;
        int L=b-a,d=L;
        for(int x=L;x>1;x/=low[x]){
            int e=d/low[x];
            if(same(a,a+e,L-e)) d=e;
        }
        cout<<d<<'\n';
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
