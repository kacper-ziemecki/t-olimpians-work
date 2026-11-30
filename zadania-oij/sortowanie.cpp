// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Sortowanie (sor) - XIX OIJ, III etap

    Obserwacje:
    1. Budujemy na początku ciągu posortowany prefiks z najmniejszych elementów. Po operacji
       przesun zaznaczone są pozycje 1..K, czyli dokładnie ten prefiks - więc przy kolejnych
       przesunięciach zostaje on na początku bez żadnych dodatkowych operacji.
    2. W jednym kroku zaznaczamy kolejne elementy (w kolejności rosnących wartości), dopóki
       stoją w ciągu w rosnącej kolejności pozycji. Po przesun dołączają do prefiksu we
       właściwej kolejności. Równe wartości porządkujemy po indeksie.
    3. Nieprzeniesione elementy zachowują względny porządek, czyli stoją w kolejności
       oryginalnych indeksów. Pozycja elementu o indeksie i = K + (liczba nieprzeniesionych
       elementów o indeksie <= i) - liczymy drzewem Fenwicka.
    4. Każdy element zaznaczamy raz, a każde przesun dokłada >= 1 element, więc operacji
       jest < 2N <= 200 000 (pełna punktacja). Kończymy, gdy reszta jest już posortowana.
    Złożoność: O(N log N).
*/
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

int n;
vector<int> fen; // ile nieprzeniesionych elementów ma dany indeks

void dodaj(int i, int d){ for(; i <= n; i += i & -i) fen[i] += d; }
int suma(int i){ int s = 0; for(; i > 0; i -= i & -i) s += fen[i]; return s; }

void solve(){
    cin >> n;
    vector<int> a(n + 1);
    for(int i = 1; i <= n; i++) cin >> a[i];
    vector<int> ord(n); // indeksy w kolejności (wartość, indeks)
    iota(ord.begin(), ord.end(), 1);
    stable_sort(ord.begin(), ord.end(), [&](int i, int j){ return a[i] < a[j]; });
    fen.assign(n + 1, 0);
    for(int i = 1; i <= n; i++) dodaj(i, 1);

    vector<int> ops; // pozycja do zaznaczenia albo -1 = przesun
    int K = 0, ptr = 0; // K - długość posortowanego prefiksu
    while(ptr < n){
        int j = ptr; // ord[ptr..j] - najdłuższy kawałek o rosnących indeksach  (obs. 2)
        while(j + 1 < n && ord[j + 1] > ord[j]) j++;
        if(j == n - 1) break; // reszta już stoi posortowana
        for(int t = ptr; t <= j; t++) ops.pb(K + suma(ord[t])); // obs. 3
        ops.pb(-1);
        for(int t = ptr; t <= j; t++) dodaj(ord[t], -1);
        K += j - ptr + 1;
        ptr = j + 1;
    }

    cout << ops.size() << endl;
    for(int p : ops){
        if(p == -1) cout << "przesun" << endl;
        else cout << "zaznacz " << p << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
