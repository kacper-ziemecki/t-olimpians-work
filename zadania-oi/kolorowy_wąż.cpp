// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Pamietamy chwile, w ktorej glowa ostatnio weszla na pole. Jesli teraz jest chwila T, a pole odwiedzono
//    w chwili t, to lezy na nim (T-t)-ty fragment liczac od glowy - o ile T-t jest mniejsze od dlugosci weza.
// 2. Zjedzenie przekaski tez zachowuje te zasade: glowa idzie dalej, a ogon stoi w miejscu.
// 3. Kolory dochodza od strony glowy, wiec trzymamy je na stosie: i-ty fragment od glowy to i-ty element od konca.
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

void solve(){
    int m,p,n;
    cin>>m>>p>>n;
    vector<vector<int>>snack(m+1,vector<int>(m+1,-1)),seen(m+1,vector<int>(m+1,-1));
    while(p--){
        int a,b,c;
        cin>>a>>b>>c;
        snack[a][b]=c;
    }
    vector<int>col={0}; // kolory od ogona do glowy
    int x=1,y=1,T=0;
    seen[1][1]=0;
    while(n--){
        char z;
        cin>>z;
        if(z=='Z'){
            int a,b;
            cin>>a>>b;
            int i=T-seen[a][b],len=col.size(); // numer fragmentu od glowy
            cout<<(seen[a][b]>=0 && i<len?col[len-1-i]:-1)<<endl;
            continue;
        }
        if(z=='G') x--;
        if(z=='D') x++;
        if(z=='L') y--;
        if(z=='P') y++;
        seen[x][y]=++T;
        if(snack[x][y]>=0){ // zjadamy przekaske
            col.pb(snack[x][y]);
            snack[x][y]=-1;
        }
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
