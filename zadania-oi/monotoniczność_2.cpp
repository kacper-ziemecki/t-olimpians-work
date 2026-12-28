// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Niech dp[i] = dlugosc najdluzszego poprawnego podciagu konczacego sie w i. Wystarczy pamietac tylko najdluzszy:
//    krotszy podciag nigdy nie daje dluzszego rozwiazania (mozna to pokazac indukcyjnie).
// 2. Z dp[j] wynika, jaki znak musi stac za j: s[(dp[j]-1) mod k]. Element i moze wiec przedluzyc j, gdy
//    a_j i a_i sa w tej relacji, a wtedy dp[i]=dp[j]+1.
// 3. Trzymamy trzy struktury wedlug znaku za j: dla '<' maksimum po a_j<a_i, dla '>' maksimum po a_j>a_i
//    (drzewa Fenwicka), a dla '=' tablice po wartosciach.
// 4. Razem O(n log A), niezaleznie od k. Podciag odtwarzamy z poprzednikow.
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

const int M=1000001;
int a[500005],dp[500005],pre[500005],same[M+1];
char s[500005];

// maksimum prefiksowe: pamieta indeks o najwiekszym dp
struct Fenwick{
    int t[M+1];
    void add(int p,int i){ for(;p<=M;p+=p&-p) if(dp[i]>dp[t[p]]) t[p]=i; }
    int get(int p){ int r=0; for(;p;p-=p&-p) if(dp[t[p]]>dp[r]) r=t[p]; return r; }
} lower,upper;

void solve(){
    int n,k,best=0;
    cin>>n>>k;
    for(int i=1;i<=n;i++) cin>>a[i];
    for(int i=0;i<k;i++) cin>>s[i];
    for(int i=1;i<=n;i++){
        // najlepszy poprzednik kazdego z trzech rodzajow
        for(int j:{lower.get(a[i]-1), upper.get(M-a[i]-1), same[a[i]]}) if(dp[j]>dp[pre[i]]) pre[i]=j;
        dp[i]=dp[pre[i]]+1;
        char c=s[(dp[i]-1)%k];            // relacja wymagana przy przedluzaniu podciagu konczacego sie w i
        if(c=='<') lower.add(a[i],i);
        else if(c=='>') upper.add(M-a[i],i);
        else if(dp[i]>dp[same[a[i]]]) same[a[i]]=i;
        if(dp[i]>dp[best]) best=i;
    }
    vector<int> r;
    for(int i=best;i;i=pre[i]) r.pb(a[i]);
    cout<<r.size()<<'\n';
    for(int i=(int)r.size()-1;i>=0;i--) cout<<r[i]<<(i?' ':'\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
