// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Operacji polowa jest najwyzej 20, wiec energie powyzej 20 mozna traktowac jako 20.
//    Zwykle dp[karteczki][energia] nie miesci sie w 8 MB.
// 2. Dzielimy stany na warstwy wedlug liczby wykonanych polowek. Warstwa i ma tylko okolo n/2^i
//    pozycji, wiec wszystkich pozycji jest najwyzej 2n.
// 3. W warstwie i pozycja h zalezy od pozycji h+1 i h+2 tej samej warstwy oraz od pozycji 2h
//    i 2h-1 warstwy i-1. Liczac wszystkie warstwy rownolegle (gdy policzymy nieparzysta
//    pozycje 2h-1, liczymy od razu pozycje h w nastepnej warstwie) pamietamy tylko po 3
//    ostatnie pozycje. Czas O(n log n), pamiec O(log^2 n).
#include<bits/stdc++.h>
#include "ckuclib.h"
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

const int C=20,INF=1000000000; // wynik nie przekracza okolo 4*10^8
int val[22][3][C+1];           // val[i][k%3][e] = najmniejszy czas dojscia do stanu
int land[23][C+1];             // dojscia do warstwy operacja polowa
int top[23];                   // najwieksza pozycja w warstwie

void upd(int &a,int b){ if(b<a) a=b; }

void solve(){
    int n=dajn(),e0=daje(),cnt=1,ans=INF;
    top[0]=n;
    while(top[cnt-1]>1) top[cnt]=(top[cnt-1]+1)/2, cnt++;
    for(auto &x:land) fill(x,x+C+1,INF);
    land[0][min(e0,C)]=0;
    for(int s=n;s;s--){
        int k=s;
        for(int i=0;i<cnt;i++){
            int *cur=val[i][k%3];
            // zbieramy dojscia: polowa z poprzedniej warstwy, jedno z k+1, dwa z k+2
            int nw[C+1];
            copy(land[i],land[i]+C+1,nw);
            fill(land[i],land[i]+C+1,INF);
            if(k+1<=top[i]){
                int *o=val[i][(k+1)%3],t=jedno(k+1);
                for(int e=0;e<=C;e++) upd(nw[min(e+1,C)],o[e]+t);
            }
            if(k+2<=top[i]){
                int *o=val[i][(k+2)%3],t=dwa(k+2);
                for(int e=0;e<=C;e++) upd(nw[e],o[e]+t);
            }
            copy(nw,nw+C+1,cur);
            // ostatnia operacja
            if(k<=2) upd(ans,*min_element(cur,cur+C+1)+(k==1 ? jedno(1) : dwa(2)));
            // polowa prowadzi do nastepnej warstwy
            if(k>1){
                int t=polowa(k);
                for(int e=1;e<=C;e++) upd(land[i+1][e-1],cur[e]+t);
            }
            if(k%2==0) break;
            k=(k+1)/2;
        }
    }
    odpowiedz(ans);
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
