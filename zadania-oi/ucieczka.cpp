// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Trasa skreca tylko w prawo i zaczyna sie w rogu, wiec jest spirala do srodka. Zawsze jestesmy w rogu
//    prostokata, w ktorym musi zostac cala reszta trasy (razem z kryjowka).
// 2. N,E,S,W[prostokat] = liczba tras, gdy wjezdzamy w jego rog jadac na polnoc / wschod / poludnie / zachod.
//    N: albo nie dojezdzamy do gornego wiersza (prostokat bez niego), albo jedziemy cala lewa kolumna
//    (musi byc wolna) i skrecamy: E[prostokat bez lewej kolumny]. Pozostale kierunki tak samo.
// 3. Gdy kryjowka jest w kolumnie (wierszu), ktora jedziemy, jest jedna trasa, o ile droga jest wolna.
// 4. Prostokat opisujemy odleglosciami a,b,c,d od kryjowki do lewego, prawego, gornego i dolnego boku.
//    Wychodzi najwyzej 50^4 stanow, a po a wystarczy pamietac poprzednia warstwe.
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

int n,m,k,x,y,col[105][105],row[105][105];
string s[105];
int N[105][105][105],E[105][105][105],S[105][105][105],W[105][105][105];    // [b][c][d]

void solve(){
    cin >> n >> m >> k >> x >> y;
    for(int i=1;i<=n;i++){
        cin >> s[i];
        s[i]=' '+s[i];
        for(int j=1;j<=m;j++){
            col[j][i]=col[j][i-1]+(s[i][j]=='*');
            row[i][j]=row[i][j-1]+(s[i][j]=='*');
        }
    }
    // czy kolumna c w wierszach l..r (albo wiersz w kolumnach l..r) jest bez patroli
    auto colFree=[&](int c,int l,int r){ return col[c][r]==col[c][l-1]; };
    auto rowFree=[&](int w,int l,int r){ return row[w][r]==row[w][l-1]; };
    for(int a=0;a<x;a++) for(int b=0;b<=m-x;b++) for(int c=0;c<y;c++) for(int d=0;d<=n-y;d++){
        int l=x-a, r=x+b, u=y-c, v=y+d;    // lewa, prawa kolumna, gorny, dolny wiersz
        long long t;
        // E jeszcze z warstwy a-1
        if(!a) t=colFree(l,y,v);
        else t=(c ? N[b][c-1][d] : 0)+(long long)(colFree(l,u,v) ? E[b][c][d] : 0);
        N[b][c][d]=t%k;
        if(!c) t=rowFree(u,l,x);
        else t=(b ? E[b-1][c][d] : 0)+(long long)(rowFree(u,l,r) ? S[b][c-1][d] : 0);
        E[b][c][d]=t%k;
        if(!b) t=colFree(r,u,y);
        else t=(d ? S[b][c][d-1] : 0)+(long long)(colFree(r,u,v) ? W[b-1][c][d] : 0);
        S[b][c][d]=t%k;
        if(!d) t=rowFree(v,x,r);
        else t=(a ? W[b][c][d] : 0)+(long long)(rowFree(v,l,r) ? N[b][c][d-1] : 0);
        W[b][c][d]=t%k;
    }
    cout << N[m-x][y-1][n-y] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
