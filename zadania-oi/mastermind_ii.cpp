// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Ukladow jest najwyzej 9! = 362880, wiec mozna je wszystkie przejrzec z nawrotami.
// 2. Cyfra x na pozycji p dodaje x do oceny A wierszy, ktore maja ja na tej samej pozycji, a do oceny B wierszy, ktore maja ja gdzie indziej.
// 3. Gdy ocena przekroczy podana wartosc, dalej nie ma sensu szukac. Na koncu oceny musza byc rowne podanym.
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

int u, A[10], B[10], uklad[10];
int poz[10][10]; // poz[i][x] - pozycja cyfry x w wierszu i, 0 - brak
bool uzyta[10];

bool szukaj(int p){
    if(p > u){
        for(int i = 1; i <= u; i++) if(A[i] || B[i]) return 0;
        return 1;
    }
    for(int x = 1; x <= 9; x++) if(!uzyta[x]){
        bool ok = 1;
        for(int i = 1; i <= u; i++) if(poz[i][x]){
            int &ocena = poz[i][x] == p ? A[i] : B[i];
            ocena -= x;
            if(ocena < 0) ok = 0;
        }
        uzyta[x] = 1;
        uklad[p] = x;
        if(ok && szukaj(p + 1)) return 1;
        // cofamy wybor
        uzyta[x] = 0;
        for(int i = 1; i <= u; i++) if(poz[i][x]) (poz[i][x] == p ? A[i] : B[i]) += x;
    }
    return 0;
}

void solve(){
    cin >> u;
    for(int i = 1; i <= u; i++){
        cin >> A[i] >> B[i];
        for(int j = 1; j <= u; j++){
            int x;
            cin >> x;
            poz[i][x] = j;
        }
    }
    szukaj(1);
    for(int i = 1; i <= u; i++) cout << uklad[i] << (i < u ? ' ' : endl);
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
