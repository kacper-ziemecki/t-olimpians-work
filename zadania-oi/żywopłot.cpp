// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Przejscia (krawedzie bez zywoplotu) musza tworzyc drzewo rozpinajace pol, wiec liczba kawalkow zywoplotu jest stala:
//    liczba krawedzi - (mn-1).
// 2. Chcemy zostawic bez zywoplotu jak najmniej miejsc na cis - to minimalne drzewo rozpinajace z wagami T=0, C=1.
// 3. Algorytm Kruskala: najpierw probujemy krawedzie T, potem C, laczac pola strukture find-union.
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

const int N=1000005;
int p[N];

int find_(int x){
    while(p[x]!=x) x=p[x]=p[p[x]];
    return x;
}
void solve(){
    int m,n;
    cin>>m>>n;
    iota(p,p+n*m,0);
    vector<string> s(2*m-1);
    for(auto& x:s) cin>>x;
    int total=0,yew=0;
    for(char c:{'T','C'}) for(int i=0;i<2*m-1;i++) for(size_t j=0;j<s[i].size();j++) if(s[i][j]==c){
        // pierwsze m wierszy to krawedzie pionowe, kolejne to poziome
        int a=i<m ? i*n+j : (i-m)*n+j;
        int b=find_(i<m ? a+1 : a+n);
        a=find_(a);
        if(a!=b) p[a]=b, s[i][j]='.';
        else s[i][j]='Z', total++, yew+=c=='C';
    }
    cout<<total<<' '<<yew<<'\n';
    for(auto& x:s) cout<<x<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
