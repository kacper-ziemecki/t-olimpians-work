// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Przegladamy dokument wierszami. Pierwszy niepokryty "x" moze pochodzic tylko od pierwszego "x" pieczeci (kazdy inny
//    "x" pieczeci ma przed soba wczesniejszy), wiec polozenie pieczeci jest wymuszone.
// 2. Kazde przylozenie zmazuje pola, ktorych juz nie uzyjemy, wiec razem wykonujemy O(nm) operacji.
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

typedef pair<int,int> pii;

void solve(){
    int q;
    cin>>q;
    while(q--){
        int n,m,a,b;
        cin>>n>>m>>a>>b;
        vector<string> t(n);
        for(auto& s:t) cin>>s;
        vector<pii> p;  // pola pieczeci wzgledem pierwszego "x"
        pii o(-1,-1);
        for(int i=0;i<a;i++){
            string s;
            cin>>s;
            for(int j=0;j<b;j++) if(s[j]=='x'){
                if(o.first<0) o={i,j};
                p.pb({i-o.first,j-o.second});
            }
        }
        bool good=true;
        for(int i=0;i<n && good;i++) for(int j=0;j<m && good;j++) if(t[i][j]=='x')
            for(auto& [x,y]:p){
                if(i+x>=n || j+y<0 || j+y>=m || t[i+x][j+y]!='x'){
                    good=false;
                    break;
                }
                t[i+x][j+y]='.';
            }
        cout<<(good ? "TAK" : "NIE")<<'\n';
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
