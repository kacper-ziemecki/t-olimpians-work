// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Kabelki (kab) - XX OIJ, I etap

    Obserwacje:
    1. Sortujemy gniazda leksykograficznie: po x, a przy równym x po y.
       Potem łączymy kolejne gniazda w pary: 1. z 2., 3. z 4., 5. z 6., ...
    2. Idąc po odcinku od A do B (A < B leksykograficznie), x nigdy nie maleje, a gdy x stoi
       w miejscu (odcinek pionowy), to rośnie y. Zatem każdy punkt P odcinka AB spełnia
       A <= P <= B w porządku leksykograficznym.
    3. Kabelek z i-tej pary leży więc w "przedziale" [p(2i-1), p(2i)] porządku leksykograficznego.
       Przedziały różnych par są rozłączne (gniazda są różne i posortowane), więc żadne dwa
       kabelki nie mają wspólnego punktu - ani w środku, ani na końcach.
    4. Remis po x trzeba rozstrzygać po y. Przy sortowaniu samym x pionowe kabelki na jednej
       prostej mogłyby na siebie nachodzić, np. (0,0)-(0,2) i (0,1)-(0,3).
    5. Podzadanie y = 0 to szczególny przypadek: sortujemy po x i łączymy sąsiadów.
    Złożoność: O(N log N) - samo sortowanie.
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

void solve(){
    int n;
    cin >> n;
    vector<pair<int, int>> p(2 * n); // gniazda jako (x, y); współrzędne <= 10^9 mieszczą się w int
    for(auto &[x, y] : p) cin >> x >> y;

    sort(p.begin(), p.end()); // pair sortuje się najpierw po x, a przy remisie po y (obs. 1 i 4)

    // łączymy kolejne gniazda: (p[0], p[1]), (p[2], p[3]), ... (obs. 2-3)
    for(int i = 0; i < 2 * n; i += 2)
        cout << p[i].first << ' ' << p[i].second << ' ' << p[i + 1].first << ' ' << p[i + 1].second << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
