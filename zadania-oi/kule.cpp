// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. To przeplyw o minimalnym koszcie na okregu: x[v] to liczba kul przelozonych z v do v+1
//    (ujemna, gdy w druga strone), a koszt to suma |x[v]|.
// 2. Kule dokladamy po jednej, kazda najtansza sciezka powiekszajaca do wolnego pudelka. Po kazdym kroku
//    rozwiazanie jest optymalne dla dotychczasowych kul.
// 3. Sciezka idzie zgodnie z zegarem albo przeciwnie. Przejscie krawedzi pod prad wczesniejszego przeplywu
//    cofa ruch, wiec kosztuje -1, w pozostalych przypadkach +1.
// 4. Kul jest najwyzej n, kazda obsluzymy w O(n), razem O(n^2).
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
    int n;
    cin >> n;
    vector<int> a(n), x(n);
    vector<bool> zajete(n);
    for(int &k : a) cin >> k;

    int wyn = 0;
    for(int i = 0; i < n; i++)
        while(a[i]--){
            int naj = INT_MAX, kier = 1, cel = i;       // najtansze wolne pudelko
            for(int d : {1, -1}){
                int koszt = 0, v = i;
                for(int krok = 0; krok < n; krok++){
                    if(!zajete[v] && koszt < naj){
                        naj = koszt;
                        kier = d;
                        cel = v;
                    }
                    if(d == 1){
                        koszt += x[v] >= 0 ? 1 : -1;
                        v = (v + 1) % n;
                    }
                    else{
                        v = (v + n - 1) % n;
                        koszt += x[v] <= 0 ? 1 : -1;
                    }
                }
            }
            wyn += naj;
            zajete[cel] = true;
            for(int v = i; v != cel; ){                 // aktualizacja przeplywu
                if(kier == 1){
                    x[v]++;
                    v = (v + 1) % n;
                }
                else{
                    v = (v + n - 1) % n;
                    x[v]--;
                }
            }
        }
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
